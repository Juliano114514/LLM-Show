package data
{
   import flash.geom.Point;
   
   public final class SpaceTransform
   {
      
      public var pos:Point;
      
      public var sx:Number;
      
      public var sy:Number;
      
      public var alpha:int;
      
      public function SpaceTransform(param1:String, param2:String, param3:String, param4:String = "", param5:String = "")
      {
         super();
         this.pos = new Point();
         if(param1 != null && param1 != "")
         {
            this.pos.x = parseFloat(param1);
         }
         if(param2 != null && param2 != "")
         {
            this.pos.y = parseFloat(param2);
         }
         if(param4 != null && param4 != "")
         {
            this.sx = parseFloat(param4);
         }
         else
         {
            this.sx = 1;
         }
         if(param5 != null && param5 != "")
         {
            this.sy = parseFloat(param5);
         }
         else
         {
            this.sy = 1;
         }
         if(param3 != null && param3 != "")
         {
            this.alpha = parseFloat(param3);
         }
      }
      
      public function toXYA() : String
      {
         var _loc1_:String = "";
         if(this.pos != null)
         {
            _loc1_ += this.pos.x.toFixed(1) + BoneString.SEP2 + this.pos.y.toFixed(1) + BoneString.SEP2;
         }
         return _loc1_ + this.alpha.toString();
      }
      
      public function toString() : String
      {
         var _loc1_:String = "";
         if(this.pos != null)
         {
            _loc1_ += this.pos.x.toFixed(1) + BoneString.SEP2 + this.pos.y.toFixed(1) + BoneString.SEP2;
         }
         _loc1_ += this.sx.toFixed(0) + BoneString.SEP2 + this.sy.toFixed(0) + BoneString.SEP2;
         return _loc1_ + this.alpha.toString();
      }
      
      public function get x() : Number
      {
         return this.pos.x;
      }
      
      public function set x(param1:Number) : void
      {
         if(this.pos != null)
         {
            this.pos.x = this.x;
         }
      }
      
      public function get y() : Number
      {
         return this.pos.y;
      }
      
      public function set y(param1:Number) : void
      {
         if(this.pos != null)
         {
            this.pos.y = this.y;
         }
      }
   }
}

