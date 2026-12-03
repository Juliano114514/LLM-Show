package fl.ik.physics
{
   import flash.display.*;
   
   public class PhysSprite extends Sprite
   {
      
      private var m_physObj:PhysObj;
      
      private var m_flashAsset:DisplayObject = null;
      
      public function PhysSprite()
      {
         super();
         this.m_physObj = null;
      }
      
      public function setPhysObj(param1:PhysObj) : void
      {
         this.m_physObj = param1;
      }
      
      public function setAsset(param1:DisplayObject) : void
      {
         this.m_flashAsset = param1;
      }
      
      public function getAsset() : DisplayObject
      {
         return this.m_flashAsset;
      }
      
      public function getPhysObj() : PhysObj
      {
         return this.m_physObj;
      }
      
      public function draw() : void
      {
         var _loc1_:Vector.<IGraphicsData> = null;
         if(this.m_flashAsset != null)
         {
            this.m_flashAsset.transform.matrix = this.transform.matrix;
         }
         else if(this.m_physObj != null)
         {
            graphics.clear();
            graphics.lineStyle(1);
            _loc1_ = new Vector.<IGraphicsData>();
            this.m_physObj.draw(_loc1_);
            graphics.drawGraphicsData(_loc1_);
         }
      }
   }
}

