package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.net.*;
   import flash.xml.*;
   
   public class IKNode
   {
      
      private var m_subTree:IKSubTree = null;
      
      private var m_linkArray:* = new Array();
      
      public function IKNode()
      {
         super();
         IKUtils.print("created IKNode");
      }
      
      public function loadXML(param1:XML) : Boolean
      {
         var tmp:XML = null;
         var symbolTree:* = undefined;
         var subTreeNode:XMLList = null;
         var shapeTree:* = undefined;
         var shapeTreeNode:XMLList = null;
         var joint:IKJoint = null;
         var xmlNode:XML = param1;
         var rtnVal:Boolean = true;
         try
         {
            IKUtils.print("IKNode::loadXML, xml node name: " + xmlNode.name());
            IKUtils.incTraceIndent();
            for each(tmp in xmlNode.elements())
            {
               IKUtils.print("sub xml node: " + tmp.name());
            }
            IKUtils.decTraceIndent();
            if(xmlNode.attribute("subTreeType") == "symbol")
            {
               symbolTree = new IKSymbolTree(xmlNode.attribute("subTreeName"));
               subTreeNode = xmlNode.SymbolTree;
               IKUtils.print("subTreeNode, length: " + subTreeNode.length());
               symbolTree.loadXML(subTreeNode);
               this.m_subTree = symbolTree;
            }
            else if(xmlNode.attribute("subTreeType") == "shape")
            {
               shapeTree = new IKShapeTree(xmlNode.attribute("subTreeName"));
               shapeTreeNode = xmlNode.ShapeTree;
               IKUtils.print("subTreeNode, length: " + shapeTreeNode.length());
               shapeTree.loadXML(shapeTreeNode);
               this.m_subTree = shapeTree;
            }
            if(this.m_subTree != null)
            {
               joint = this.m_subTree.getRootJoint();
               if(joint != null)
               {
                  joint.setNodeToTreePointers(this.m_subTree);
               }
            }
         }
         catch(e:Error)
         {
            rtnVal = false;
            IKUtils.error("error in IKNode::loadXML: " + e.toString());
         }
         return rtnVal;
      }
      
      public function getSubTree() : IKSubTree
      {
         return this.m_subTree;
      }
      
      public function numLinks() : int
      {
         return this.m_linkArray.length;
      }
      
      public function getLink(param1:int) : IKLink
      {
         if(param1 < 0 || param1 >= this.numLinks())
         {
            IKUtils.ASSERT(false,"invalid link index");
            return null;
         }
         return this.m_linkArray[param1];
      }
      
      public function addLink(param1:IKLink) : void
      {
         this.m_linkArray.push(param1);
      }
      
      public function attachElements(param1:DisplayObjectContainer) : void
      {
         if(this.m_subTree != null)
         {
            this.m_subTree.attachElements(param1);
         }
      }
   }
}

